/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 99.61977186311788, "KoPercent": 0.38022813688212925};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7726973684210526, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "see books"], "isController": true}, {"data": [0.7083333333333334, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.7083333333333334, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9761904761904762, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9523809523809523, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=5f96276b-f4a4-4386-9209-d0a7213b1499"], "isController": false}, {"data": [0.9583333333333334, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/5efb8987-ecaf-4b80-bbea-afe1b5bcd1d4"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=93afd5e4-eaf4-46e5-b629-aab375406fc9"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e6e08aad-5f22-4ed0-8fb6-b4856899c55d"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [0.975, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/1f050200-5151-46c9-9944-6543d3981b2b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d401d9bf-83fd-4bbb-8303-fd399f2c8d63"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=dd4605ff-b6a2-4e07-a4be-b5fa83f0c571"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.6944444444444444, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.975, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7222222222222222, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.975, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.8181818181818182, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=44124de5-e520-4e0e-9fe6-302516d05f03"], "isController": false}, {"data": [0.7941176470588235, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/cc8132f2-0e49-4d8a-bbad-2965fdebea7d"], "isController": false}, {"data": [0.875, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/0d3301ee-d621-4a49-8aec-5779621f267a"], "isController": false}, {"data": [0.0, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/9f5231ad-2c70-403b-a92c-b829edf01c4a"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/93afd5e4-eaf4-46e5-b629-aab375406fc9"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/5971d462-1607-4324-93c9-3a15a7e30d76"], "isController": false}, {"data": [0.4722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/48379f0c-2cd6-46ea-83c2-b77ee191cf5e"], "isController": false}, {"data": [0.7380952380952381, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/a8b6b973-d449-4e73-85b5-25e5c1383e24"], "isController": false}, {"data": [0.38095238095238093, 500, 1500, "register"], "isController": true}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/d401d9bf-83fd-4bbb-8303-fd399f2c8d63"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/5f96276b-f4a4-4386-9209-d0a7213b1499"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=5971d462-1607-4324-93c9-3a15a7e30d76"], "isController": false}, {"data": [0.3305084745762712, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.38095238095238093, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=aafd0fe4-8c25-4946-98bf-1c3c4b21b227"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [0.7727272727272727, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.4, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/2f95b510-1067-4ac8-8e25-782d4e393ab1"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/dd4605ff-b6a2-4e07-a4be-b5fa83f0c571"], "isController": false}, {"data": [0.3220338983050847, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e6e08aad-5f22-4ed0-8fb6-b4856899c55d"], "isController": false}, {"data": [0.9152542372881356, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/44124de5-e520-4e0e-9fe6-302516d05f03"], "isController": false}, {"data": [0.4915254237288136, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [0.9745762711864406, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.4915254237288136, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/ab5fa186-0488-44c3-95be-491b026b7f48"], "isController": false}, {"data": [0.9717514124293786, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a8b6b973-d449-4e73-85b5-25e5c1383e24"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=0d3301ee-d621-4a49-8aec-5779621f267a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=cc8132f2-0e49-4d8a-bbad-2965fdebea7d"], "isController": false}, {"data": [0.8, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/f6629c95-e451-4a1a-8be5-58e4a34dd99b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/aafd0fe4-8c25-4946-98bf-1c3c4b21b227"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.925, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.925, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1315, 5, 0.38022813688212925, 433.69049429657724, 1, 2341, 153.0, 1123.0, 1393.0, 1826.6799999999998, 5.12484752117166, 740.0254892049373, 3.7365609764295984], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 59, 1, 1.694915254237288, 2095.5084745762715, 1684, 2864, 2137.0, 2426.0, 2539.0, 2864.0, 0.2596042575098232, 312.39921514400334, 1.2739626898631138], "isController": true}, {"data": ["deleteBook", 12, 0, 0.0, 553.8333333333334, 472, 997, 519.0, 868.6000000000005, 997.0, 997.0, 0.06521951802776177, 0.01178282308118743, 0.04432889115949433], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 12, 0, 0.0, 553.8333333333334, 472, 997, 519.0, 868.6000000000005, 997.0, 997.0, 0.06387837557290918, 0.011540526836902537, 0.04341733339721171], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 21, 0, 0.0, 224.61904761904756, 138, 433, 142.0, 428.6, 432.6, 433.0, 0.11364927832708262, 0.03853843645652374, 0.06436109149308092], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 21, 0, 0.0, 155.52380952380952, 140, 418, 143.0, 144.8, 390.6999999999996, 418.0, 0.11364804823006695, 0.08445914521785249, 0.05704599295923282], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 21, 0, 0.0, 223.23809523809524, 139, 1257, 142.0, 418.2, 1173.199999999999, 1257.0, 0.11364804823006695, 1.6204254123800608, 0.06645852894778143], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 21, 0, 0.0, 311.0476190476191, 140, 1426, 143.0, 871.0000000000005, 1381.1999999999994, 1426.0, 0.11364927832708262, 4.898783859705378, 0.06634826265430596], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=5f96276b-f4a4-4386-9209-d0a7213b1499", 1, 0, 0.0, 495.0, 495, 495, 495.0, 495.0, 495.0, 495.0, 2.0202020202020203, 0.36497790404040403, 1.392834595959596], "isController": false}, {"data": ["goToProfile", 12, 0, 0.0, 297.6666666666667, 233, 634, 249.5, 558.7000000000003, 634.0, 634.0, 0.06543574754888595, 0.15316800185128637, 0.04230318835679932], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/5efb8987-ecaf-4b80-bbea-afe1b5bcd1d4", 1, 0, 0.0, 931.0, 931, 931, 931.0, 931.0, 931.0, 931.0, 1.0741138560687433, 0.3430031552094522, 0.6409019199785176], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=93afd5e4-eaf4-46e5-b629-aab375406fc9", 1, 0, 0.0, 832.0, 832, 832, 832.0, 832.0, 832.0, 832.0, 1.201923076923077, 0.2171443058894231, 0.8286696213942308], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e6e08aad-5f22-4ed0-8fb6-b4856899c55d", 1, 0, 0.0, 478.0, 478, 478, 478.0, 478.0, 478.0, 478.0, 2.092050209205021, 0.377958289748954, 1.4423705543933054], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 20, 0, 0.0, 184.74999999999991, 141, 423, 143.0, 422.0, 422.95, 423.0, 0.09512711360555542, 0.07069505220100358, 0.04774935194653856], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 20, 0, 0.0, 244.95000000000002, 139, 506, 143.0, 426.9, 502.04999999999995, 506.0, 0.09512801853093801, 0.03259806806885366, 0.053853234709360126], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 2, 0, 0.0, 703.0, 701, 705, 703.0, 705.0, 705.0, 705.0, 0.23441162681669012, 68.92480148265354, 0.13368788091889358], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 2, 0, 0.0, 974.0, 968, 980, 974.0, 980.0, 980.0, 980.0, 0.22729855665416523, 204.52364082566203, 0.12940923684509603], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1f050200-5151-46c9-9944-6543d3981b2b", 1, 0, 0.0, 441.0, 441, 441, 441.0, 441.0, 441.0, 441.0, 2.2675736961451247, 0.7241177721088435, 1.3530151643990929], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 2, 0, 0.0, 283.0, 141, 425, 283.0, 425.0, 425.0, 425.0, 0.2508780732563974, 0.4439365905669844, 0.13891393314099346], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 17, 0, 0.0, 193.2941176470588, 141, 432, 143.0, 426.4, 432.0, 432.0, 0.08743101949711735, 0.06497559163799443, 0.04388627345851398], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 17, 0, 0.0, 192.9411764705882, 139, 426, 142.0, 423.6, 426.0, 426.0, 0.08743281816545374, 0.03884452066243217, 0.049000147864324835], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d401d9bf-83fd-4bbb-8303-fd399f2c8d63", 1, 0, 0.0, 467.0, 467, 467, 467.0, 467.0, 467.0, 467.0, 2.1413276231263385, 0.3868609475374732, 1.476345021413276], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=dd4605ff-b6a2-4e07-a4be-b5fa83f0c571", 1, 0, 0.0, 506.0, 506, 506, 506.0, 506.0, 506.0, 506.0, 1.976284584980237, 0.35704360177865613, 1.3625555830039526], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 17, 0, 0.0, 310.2352941176471, 141, 1301, 144.0, 601.7999999999994, 1301.0, 1301.0, 0.08743236849143163, 4.649932408671748, 0.05095868627723261], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 17, 0, 0.0, 208.29411764705884, 140, 978, 142.0, 529.9999999999995, 978.0, 978.0, 0.08743281816545374, 1.5344238595160336, 0.05104433197469591], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 2, 0, 0.0, 142.5, 142, 143, 142.5, 143.0, 143.0, 143.0, 0.25081514923501375, 0.1863968052420366, 0.14083858477552044], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 18, 0, 0.0, 809.2777777777777, 141, 1543, 1123.0, 1417.0000000000002, 1543.0, 1543.0, 0.08839996071112857, 44.20083404442098, 0.04774902391710048], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 20, 0, 0.0, 210.9, 139, 977, 142.0, 419.9, 949.1499999999996, 977.0, 0.09500194753992457, 4.298471663590979, 0.055442542822127856], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 18, 0, 0.0, 668.2222222222222, 142, 1264, 697.5, 1138.9, 1264.0, 1264.0, 0.08839996071112857, 14.450880469747569, 0.04783535200373244], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 20, 0, 0.0, 247.55, 140, 1129, 142.0, 429.3, 1094.0499999999995, 1129.0, 0.0950014962735663, 1.4210052909895832, 0.05553505436460624], "isController": false}, {"data": ["deleteBooks", 11, 0, 0.0, 503.0, 249, 832, 479.0, 778.4000000000002, 832.0, 832.0, 0.06221930608504813, 0.011240792603255766, 0.04289729501566795], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=44124de5-e520-4e0e-9fe6-302516d05f03", 1, 0, 0.0, 541.0, 541, 541, 541.0, 541.0, 541.0, 541.0, 1.8484288354898337, 0.3339446626617375, 1.2744050369685767], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 17, 0, 0.0, 505.5882352941176, 284, 1444, 299.0, 975.9999999999995, 1444.0, 1444.0, 0.08736721468180347, 6.283483404726053, 0.19474437220232194], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/cc8132f2-0e49-4d8a-bbad-2965fdebea7d", 3, 0, 0.0, 903.0, 253, 1504, 952.0, 1504.0, 1504.0, 1504.0, 0.060921127446998624, 0.039166414943952566, 0.039067259463081795], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 20, 0, 0.0, 429.04999999999995, 163, 986, 409.0, 871.7000000000007, 981.9, 986.0, 0.09307130658153745, 0.05716977718729204, 0.04208204584692562], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 18, 0, 0.0, 173.2777777777778, 140, 421, 143.0, 421.0, 421.0, 421.0, 0.088519075860848, 0.0657841960254935, 0.04443242675046472], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 18, 0, 0.0, 235.94444444444446, 140, 426, 143.0, 423.3, 426.0, 426.0, 0.08851994649461012, 0.09754867367613503, 0.046353869551105514], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/0d3301ee-d621-4a49-8aec-5779621f267a", 3, 0, 0.0, 558.3333333333333, 235, 1163, 277.0, 1163.0, 1163.0, 1163.0, 0.06592682122843645, 0.029830169761564662, 0.04227729095703769], "isController": false}, {"data": ["login", 20, 0, 0.0, 2205.35, 1504, 4475, 2139.0, 3248.2000000000007, 4414.9, 4475.0, 0.09009780116316261, 10.906699573950023, 0.150878622494718], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 20, 0, 0.0, 144.29999999999998, 141, 148, 144.0, 146.0, 147.9, 148.0, 0.09824775135459088, 0.07953846276655843, 0.03492400536432722], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9f5231ad-2c70-403b-a92c-b829edf01c4a", 2, 0, 0.0, 242.0, 240, 244, 242.0, 244.0, 244.0, 244.0, 0.025079627818323177, 0.02853297500815088, 0.015589046002307327], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/93afd5e4-eaf4-46e5-b629-aab375406fc9", 3, 0, 0.0, 744.0, 601, 997, 634.0, 997.0, 997.0, 997.0, 0.019728665092757607, 0.023318614242123333, 0.012651520258050941], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5971d462-1607-4324-93c9-3a15a7e30d76", 3, 0, 0.0, 334.6666666666667, 246, 499, 259.0, 499.0, 499.0, 499.0, 0.032081444092736756, 0.026744979922362907, 0.020573061478740697], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 18, 0, 0.0, 1038.3333333333333, 285, 1686, 1334.0, 1561.8000000000002, 1686.0, 1686.0, 0.08833748846705011, 58.77326220529632, 0.18611642942325435], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/48379f0c-2cd6-46ea-83c2-b77ee191cf5e", 1, 0, 0.0, 236.0, 236, 236, 236.0, 236.0, 236.0, 236.0, 4.237288135593221, 1.3531183792372883, 2.5283037605932206], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 21, 0, 0.0, 523.1428571428572, 284, 1572, 330.0, 1289.2000000000003, 1554.8999999999996, 1572.0, 0.113559551169393, 6.63698120859808, 0.2540145075706367], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 2, 0, 0.0, 1117.5, 1111, 1124, 1117.5, 1124.0, 1124.0, 1124.0, 0.22363860002236388, 267.5495149837862, 0.5042788354019904], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a8b6b973-d449-4e73-85b5-25e5c1383e24", 3, 0, 0.0, 425.0, 238, 546, 491.0, 546.0, 546.0, 546.0, 0.022624605012104164, 0.02713921532213667, 0.014508617146433986], "isController": false}, {"data": ["register", 21, 2, 9.523809523809524, 997.6666666666665, 166, 2118, 923.0, 1765.4, 2088.8999999999996, 2118.0, 0.0844187168355041, 0.02708747889532079, 0.038087350759768455], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818", 20, 0, 0.0, 508.4, 283, 1272, 425.0, 846.8, 1250.7499999999998, 1272.0, 0.09493700929433321, 5.81866055895351, 0.21230103279598986], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 15, 0, 0.0, 144.20000000000002, 141, 151, 143.0, 148.6, 151.0, 151.0, 0.09214891264283082, 0.07154139213969775, 0.032756058791006265], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d401d9bf-83fd-4bbb-8303-fd399f2c8d63", 3, 0, 0.0, 352.6666666666667, 260, 537, 261.0, 537.0, 537.0, 537.0, 0.031186976318689316, 0.0259992989427615, 0.019999460725201156], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5f96276b-f4a4-4386-9209-d0a7213b1499", 3, 0, 0.0, 669.6666666666666, 343, 1177, 489.0, 1177.0, 1177.0, 1177.0, 0.016137361218693518, 0.0222466551956924, 0.010348503125268957], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 20, 0, 0.0, 560.8499999999999, 283, 1682, 289.0, 1525.8000000000002, 1674.6499999999999, 1682.0, 0.08562596864377028, 15.478562033606051, 0.18928857931533474], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 5, 0, 0.0, 143.0, 142, 144, 143.0, 144.0, 144.0, 144.0, 0.02552531089828674, 0.0189694937437463, 0.012812509571991587], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 5, 0, 0.0, 141.6, 141, 143, 141.0, 143.0, 143.0, 143.0, 0.025525832142127832, 0.006830154303655299, 0.01455770114355728], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 5, 0, 0.0, 142.0, 141, 144, 142.0, 144.0, 144.0, 144.0, 0.02552596245641442, 0.00688004456833045, 0.015006474022228008], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 5, 0, 0.0, 142.0, 141, 143, 142.0, 143.0, 143.0, 143.0, 0.025525832142127832, 0.0068800094445578925, 0.015031324982131918], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=5971d462-1607-4324-93c9-3a15a7e30d76", 1, 0, 0.0, 460.0, 460, 460, 460.0, 460.0, 460.0, 460.0, 2.1739130434782608, 0.39274796195652173, 1.4988111413043477], "isController": false}, {"data": ["https://demoqa.com/books", 59, 1, 1.694915254237288, 1379.779661016949, 1108, 2286, 1260.0, 1841.0, 1883.0, 2286.0, 0.255226740841037, 305.3403990337613, 0.5018693195828124], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 21, 2, 9.523809523809524, 997.6666666666665, 166, 2118, 923.0, 1765.4, 2088.8999999999996, 2118.0, 0.08257703257467323, 0.02649653667993142, 0.0372564346186514], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=aafd0fe4-8c25-4946-98bf-1c3c4b21b227", 1, 0, 0.0, 564.0, 564, 564, 564.0, 564.0, 564.0, 564.0, 1.7730496453900708, 0.32032635195035464, 1.2224346187943265], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 2, 0, 0.0, 280.0, 140, 420, 280.0, 420.0, 420.0, 420.0, 0.04744395682599929, 0.01278762898825762, 0.027938189419997626], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 2, 0, 0.0, 142.0, 141, 143, 142.0, 143.0, 143.0, 143.0, 0.047760053491259905, 0.012872826917566148, 0.02807768769701022], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 15, 0, 0.0, 337.33333333333337, 139, 1401, 142.0, 1314.6000000000001, 1401.0, 1401.0, 0.08863205289560917, 10.654207492806032, 0.05109037736573721], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 15, 0, 0.0, 280.8666666666667, 140, 1105, 142.0, 864.4000000000001, 1105.0, 1105.0, 0.08899805984229545, 3.509907338186694, 0.05138826775659624], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 15, 0, 0.0, 160.86666666666667, 140, 419, 143.0, 254.0000000000001, 419.0, 419.0, 0.08929475006399458, 0.06636064921748033, 0.044821778840716024], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 2, 0, 0.0, 283.5, 143, 424, 283.5, 424.0, 424.0, 424.0, 0.047439455395052066, 0.012693760525629165, 0.027055314404990632], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 15, 0, 0.0, 178.0, 139, 425, 141.0, 420.8, 425.0, 425.0, 0.08914615809773985, 0.041706008599632714, 0.04984291704058527], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 2, 0, 0.0, 142.5, 142, 143, 142.5, 143.0, 143.0, 143.0, 0.047758913007139955, 0.03549270781097022, 0.023972735630537048], "isController": false}, {"data": ["deleteAccount", 11, 0, 0.0, 607.1818181818181, 465, 1163, 499.0, 1120.8000000000002, 1163.0, 1163.0, 0.0630112503723392, 0.011383868475471438, 0.04288949366164104], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 2, 0, 0.0, 146.5, 144, 149, 146.5, 149.0, 149.0, 149.0, 0.049392472587177716, 0.03887727822779809, 0.01755748048997333], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 20, 0, 0.0, 1214.6000000000001, 829, 2341, 1083.0, 2038.4000000000005, 2327.2999999999997, 2341.0, 0.09211580799380982, 0.0476771271842961, 0.04236967340340276], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2f95b510-1067-4ac8-8e25-782d4e393ab1", 1, 0, 0.0, 326.0, 326, 326, 326.0, 326.0, 326.0, 326.0, 3.067484662576687, 0.9795580904907976, 1.8303057898773005], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 2, 0, 0.0, 426.0, 285, 567, 426.0, 567.0, 567.0, 567.0, 0.047280206141698776, 0.07327508510437106, 0.106334291742512], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/dd4605ff-b6a2-4e07-a4be-b5fa83f0c571", 3, 0, 0.0, 312.6666666666667, 235, 465, 238.0, 465.0, 465.0, 465.0, 0.02393394231919901, 0.02400406129083729, 0.015348263791934262], "isController": false}, {"data": ["addBook", 59, 1, 1.694915254237288, 1451.4745762711868, 727, 2930, 1211.0, 2339.0, 2485.0, 2930.0, 0.2820766579175093, 104.01741106218594, 1.023461666260285], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/e6e08aad-5f22-4ed0-8fb6-b4856899c55d", 3, 0, 0.0, 325.3333333333333, 233, 496, 247.0, 496.0, 496.0, 496.0, 0.023249145593899425, 0.02331725832513155, 0.014909120058587846], "isController": false}, {"data": ["https://demoqa.com/books-0", 59, 0, 0.0, 258.2033898305085, 141, 573, 144.0, 566.0, 571.0, 573.0, 0.2563088913119974, 0.19047955692229496, 0.12389931757757688], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/44124de5-e520-4e0e-9fe6-302516d05f03", 3, 0, 0.0, 339.3333333333333, 233, 521, 264.0, 521.0, 521.0, 521.0, 0.036617517820525344, 0.030526517948686653, 0.023481936883605118], "isController": false}, {"data": ["https://demoqa.com/books-3", 59, 0, 0.0, 852.1016949152541, 694, 1687, 708.0, 1119.0, 1133.0, 1687.0, 0.2561953685088127, 75.32994482843594, 0.1288482566230845], "isController": false}, {"data": ["https://demoqa.com/books-1", 59, 1, 1.694915254237288, 214.98305084745766, 1, 564, 144.0, 428.0, 441.0, 564.0, 0.2568154019596321, 0.4549317194770542, 0.12277966217892634], "isController": false}, {"data": ["https://demoqa.com/books-2", 59, 0, 0.0, 1105.4237288135596, 965, 1677, 987.0, 1404.0, 1409.0, 1677.0, 0.25588980257451166, 230.25009416283916, 0.12844468605790915], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 20, 0, 0.0, 173.9, 141, 430, 145.0, 399.70000000000056, 429.8, 430.0, 0.08986260008447085, 0.06713368072716816, 0.03194334612377674], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ab5fa186-0488-44c3-95be-491b026b7f48", 1, 0, 0.0, 539.0, 539, 539, 539.0, 539.0, 539.0, 539.0, 1.8552875695732838, 0.5924599953617811, 1.1070124072356216], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 177, 1, 0.5649717514124294, 222.0677966101695, 140, 1229, 146.0, 365.0000000000002, 485.7999999999994, 1225.88, 0.7291211824121142, 1.5923297326967596, 0.3499216876992725], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 5, 0, 0.0, 147.0, 143, 159, 144.0, 159.0, 159.0, 159.0, 0.02561278590272264, 0.019834901582870167, 0.009104544988858439], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 21, 0, 0.0, 144.66666666666669, 141, 150, 144.0, 148.4, 149.9, 150.0, 0.11305274718175652, 0.09174495401175749, 0.040186718724765015], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a8b6b973-d449-4e73-85b5-25e5c1383e24", 1, 0, 0.0, 462.0, 462, 462, 462.0, 462.0, 462.0, 462.0, 2.1645021645021645, 0.3910477543290043, 1.4923227813852813], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=0d3301ee-d621-4a49-8aec-5779621f267a", 1, 0, 0.0, 249.0, 249, 249, 249.0, 249.0, 249.0, 249.0, 4.016064257028112, 0.725558483935743, 2.7688880522088355], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 5, 0, 0.0, 287.0, 285, 290, 286.0, 290.0, 290.0, 290.0, 0.025506690404893204, 0.03953038835211476, 0.057365144533661185], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=cc8132f2-0e49-4d8a-bbad-2965fdebea7d", 1, 0, 0.0, 479.0, 479, 479, 479.0, 479.0, 479.0, 479.0, 2.08768267223382, 0.37716923277661796, 1.4393593423799582], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 15, 0, 0.0, 518.1999999999999, 283, 1545, 287.0, 1456.8, 1545.0, 1545.0, 0.08855618004061777, 14.244809270282317, 0.19614386726314176], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f6629c95-e451-4a1a-8be5-58e4a34dd99b", 1, 0, 0.0, 280.0, 280, 280, 280.0, 280.0, 280.0, 280.0, 3.571428571428571, 1.1404854910714284, 2.130998883928571], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/aafd0fe4-8c25-4946-98bf-1c3c4b21b227", 3, 0, 0.0, 373.0, 271, 465, 383.0, 465.0, 465.0, 465.0, 0.0169419737399407, 0.020024839404207257, 0.010864481857969788], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 17, 0, 0.0, 196.23529411764707, 143, 428, 145.0, 427.2, 428.0, 428.0, 0.08676833874359446, 0.07193976522784344, 0.030843432912762092], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 18, 0, 0.0, 161.88888888888889, 141, 428, 144.0, 199.40000000000038, 428.0, 428.0, 0.09139653911771875, 0.07095727402205704, 0.03248861351450159], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 20, 0, 0.0, 170.70000000000005, 140, 420, 143.0, 392.6000000000006, 420.0, 420.0, 0.0856791572598092, 0.06367367058077616, 0.04300692073392766], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 20, 0, 0.0, 234.64999999999998, 139, 425, 142.5, 423.8, 424.95, 425.0, 0.08567989135789776, 0.04222914176594824, 0.047784947221186924], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 20, 0, 0.0, 360.35, 139, 1391, 142.0, 1296.1000000000001, 1386.4499999999998, 1391.0, 0.08568062546856592, 11.583966176234336, 0.049266359644425405], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 20, 0, 0.0, 270.45, 140, 1183, 141.5, 824.8000000000003, 1165.7999999999997, 1183.0, 0.0856791572598092, 3.7985067863247495, 0.04934918647640182], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 2, 40.0, 0.1520912547528517], "isController": false}, {"data": ["Non HTTP response code: java.lang.NullPointerException/Non HTTP response message: null", 1, 20.0, 0.07604562737642585], "isController": false}, {"data": ["401/Unauthorized", 1, 20.0, 0.07604562737642585], "isController": false}, {"data": ["Assertion failed", 1, 20.0, 0.07604562737642585], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1315, 5, "406/Not Acceptable", 2, "Non HTTP response code: java.lang.NullPointerException/Non HTTP response message: null", 1, "401/Unauthorized", 1, "Assertion failed", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/books", 59, 1, "Assertion failed", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 21, 2, "406/Not Acceptable", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/books-1", 59, 1, "Non HTTP response code: java.lang.NullPointerException/Non HTTP response message: null", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 177, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
