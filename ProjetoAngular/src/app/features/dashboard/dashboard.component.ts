import { Component, OnInit } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms'; 
import { Observable, Subject, combineLatest, of } from 'rxjs';
import { map, startWith, switchMap, debounceTime, distinctUntilChanged, filter, catchError, shareReplay } from 'rxjs/operators';
import { ApiService } from '../../core/api/api.service';
import { Vehicle, VehicleData } from '../../core/models/vehicle.model';
import { CommonModule } from '@angular/common'; 
import { Router, RouterLink } from '@angular/router'; 

@Component({
  selector: 'app-dashboard',
  standalone: true, 
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    RouterLink 
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {

  allVehicles$!: Observable<Vehicle[]>;
  selectedVehicle$!: Observable<Vehicle | undefined>;
  vehicleData$!: Observable<VehicleData | null>;

  modelSearchControl = new FormControl('');
  vinSearchControl = new FormControl('');
  vinError$ = new Subject<string | null>();

  // Lista de VINs disponíveis (agora com a propriedade 'model')
  availableVins = [
    { code: '2FRHDUYS2Y63NHD22454', label: 'Ranger (Ativo)', model: 'Ranger' },
    { code: '2RFAASDY54E4HDU34874', label: 'Mustang (Desligado)', model: 'Mustang' },
    { code: '2FRHDUYS2Y63NHD22455', label: 'Territory (Ativo)', model: 'Territory' },
    { code: '2RFAASDY54E4HDU34875', label: 'Bronco (Desligado)', model: 'Bronco Sport' },
    { code: '2FRHDUYS2Y63NHD22654', label: 'Frota A', model: 'Ranger' },
    { code: '2FRHDUYS2Y63NHD22854', label: 'Frota B', model: 'Ranger' }
  ];

  constructor(
    private apiService: ApiService,
    private router: Router 
  ) { }

  ngOnInit(): void {
    // 1. Busca lista de veículos
    this.allVehicles$ = this.apiService.getVehicles().pipe(
      map(response => response.vehicles),
      catchError(err => {
        console.error('Falha ao buscar veículos:', err);
        return of([]); 
      }),
      shareReplay(1) 
    );

    // 2. Veículo Selecionado (Dropdown -> Cards/Imagem)
    this.selectedVehicle$ = combineLatest([
      this.allVehicles$,
      this.modelSearchControl.valueChanges.pipe(startWith('')) 
    ]).pipe(
      map(([vehicles, selectedName]) => { 
        return vehicles.find(v => v.vehicle === selectedName);
      })
    );
    
    // 3. Dados da Tabela (VIN -> Tabela)
    this.vehicleData$ = this.vinSearchControl.valueChanges.pipe(
      debounceTime(300), 
      distinctUntilChanged(), 
      filter(vin => !!vin && vin.length > 10), 
      switchMap(vin => {
        this.vinError$.next(null); 
        return this.apiService.getVehicleData(vin!).pipe(
          catchError(err => { 
            this.vinError$.next(err.error?.message || 'Código VIN utilizado não foi encontrado!');
            return of(null); 
          })
        );
      }),
    );

    // 4. Sincronização: Ao mudar o Modelo no Dropdown, seleciona o VIN automaticamente
    this.modelSearchControl.valueChanges.subscribe(modelName => {
      if (modelName) {
        // Procura um VIN compatível com o modelo escolhido
        const found = this.availableVins.find(item => item.model === modelName);
        
        if (found) {
          // Só atualiza se for diferente para evitar loops
          if (this.vinSearchControl.value !== found.code) {
             this.vinSearchControl.setValue(found.code);
          }
        }
      }
    });
  }

  logout(event: Event): void {
    event.preventDefault(); 
    this.router.navigate(['/login']);
  }

  // Função chamada ao clicar nos botões de sugestão
  searchVin(code: string, model: string): void {
    this.vinSearchControl.setValue(code);
    this.modelSearchControl.setValue(model);
  }
}